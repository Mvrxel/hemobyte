# Benchmark

`tools/benchmark.py` runs the same JavaScript files on several engines, checks every answer and reports speedups. It needs Python 3.13 and the packages that `.agents/setup` installs.

```sh
python3 tools/benchmark.py fetch                    # once: the Octane programs
tools/references.sh quickjs-fast quickjs-ng-fast    # once: the reference engines
python3 tools/benchmark.py list

python3 tools/benchmark.py run \
    --engine 'qjs=build/qjs-fast --script' \
    --engine 'qjs-ng=build/qjs-ng-fast --script' \
    --engine control=build/hemobyte-control \
    --engine candidate=build/hemobyte-candidate \
    --baseline control
```

**Don't build or test anything while it runs**, because the orb's logical CPUs share cores and cache. The command exits with 1 when it rejects any engine on any workload, and still writes the raw JSON.

Without `--workload` it runs the whole tuning set. Choose others by workload or group name, as in `--workload loop --workload octane`. The first engine is the baseline of the pairwise speedups unless `--baseline` names another.

To repeat an older 28-workload `all` run, pass `--set all --workload load --workload micro --workload real --workload octane`. It now includes the three later `load` workloads.

## The headline compares with the faster reference

Engines named `qjs` and `qjs-ng` are the references, and `--reference NAME` picks others. Give those names to the [fast builds](references.md#the-fast-builds-are-the-fastest-we-measured). On each workload the reference is the one with the lower median, and the ratio is its time divided by the engine's.

The report ends with one row per engine and set:

- the geometric mean of the ratios with its 95% interval. The `tuning` row is the headline;
- how many workloads of the set count. **It is the headline only when that is all of them**;
- the geometric mean of peak memory divided by the same reference's peak;
- how many workloads are slower than the reference. The raw JSON names them.

## The suite has two sets

[Speed phase](speed.md) freezes the suite: workloads may be added, but none edited or removed. Each entry in `workloads.json` has a `set`:

| Set | Workloads | Use |
|---|---:|---|
| `tuning` | 85 | Everybody profiles, trains and tunes on it. It gives the headline. |
| `held-out` | 28 | Shows whether gains are general. Runs only at milestones, with `--set held-out`, or `--set all` for both. Naming a held-out workload without `--set` stops the command. |

Held-out workloads are a quarter of the suite, drawn only from those added for this phase, in `quickjs`, `everyday`, `code` and `load`. **`micro`, `real`, `app`, `octane`, `memory`, `roots` and `control` have nothing held out**, because earlier rounds were tuned on them, so a gain only there has no held-out check.

Within each group we kept the random draw in which both sets were closest in average ratio and spread at the start of the phase. A gap that opens later means the gains did not carry over.

## A run counts only if its answer is right

A run must exit with 0 before the timeout and print exactly the expected text from [`workloads.json`](../bench/workloads.json). That text is what both references print. V8 prints the same everywhere except `context`, which it can't run.

One bad run rejects the engine on that workload, including its earlier correct runs, and the JSON keeps it with its output. If an engine's files change during the measurement, all its results are rejected.

## What the numbers mean

Each run is a new process on one pinned CPU. Every round runs every workload once per engine, in an order the seed fixes. Two warmup rounds are checked but not counted, then 15 are timed.

| Number | Meaning |
|---|---|
| Wall time | The whole process: start, parse, run and exit. There are no phases: the harness can't see them, and engines' own clocks aren't comparable. Use `startup` and `parse` for those costs. |
| CPU time | User plus system time. Well below wall time means something else used the CPU. |
| p95, maximum | The slow tail. With 15 rounds, p95 lies between the two slowest runs. |
| IQR | The middle half of the runs divided by the median: how noisy a row is. |
| Throughput | A fixed amount of work divided by the median wall time, so it includes startup. |
| Peak memory | Three separate runs under GNU `time`, where a tiny C program reads 1.3 MiB. Python's own `wait4` would report Python's peak. |
| Speedup | Baseline median divided by the engine's, so above 1 is faster. Brackets hold a 95% bootstrap interval over whole rounds. Below 10 rounds the interval is too narrow. |

**An interval that contains 1 shows no difference.** It covers noise within one session, not another orb or code layout changes between builds. Repeat a small gain in a second session before trusting it.

"Own" geometric means cover workloads that the engine and the baseline both answered, "Shared" those that every engine answered. **Compare engines only on "Shared"**, and read the count beside each mean: three easy workloads can give a high mean.

**Judge `startup` over several harness runs of about 100 rounds each.** Its time depends on where the file sits in memory, which changes on every read from disk: one build lost 5% to its control in one session and 0.6% over 20. Take each run's median and get the interval from the ratios of the runs.

The harness rereads every engine from disk when it starts, so a freshly linked file has no advantage. Name each file once: a file that ran twice per round measured about 5% faster than identical copies that ran once.

## Pass `--script` to both reference engines

Given only a file, quickjs-ng compiles it once to see whether it could be a module and again to run it. Our files can be, so it runs them as strict modules, while Bellard's `qjs` runs them as sloppy scripts. Recursive calls took 34 ms as a module and 41 ms as a script, and most Octane programs fail as modules.

Before measuring, the harness runs `print(typeof this)` on each engine, records whether it sees a script, and warns when it doesn't.

## An engine needs only `print` and a file argument

An engine is any command that takes a JavaScript path as its last argument, writes `print` output to standard output and exits with 0. The harness hashes the executable and every file named in the command.

| Group | Contents | Needs |
|---|---|---|
| `load` | `startup`; `context`, eight fresh contexts; `parse`, which compiles 465 KB of source without running it; `compile`, one large modern script; `compile-functions`, many small ones | `os.Worker` for `context` |
| `micro` | loop, integer and double arithmetic, calls, closures, properties, arrays, typed arrays, strings | ES5, plus typed arrays for one workload |
| `quickjs` | the tests of QuickJS's own `microbench.js`, in 24 programs by theme | ES2020 |
| `everyday` | JSON, strings, regular expressions, objects, arrays, closures, recursion, exceptions, Map and Set, typed arrays, dates, numbers | ES2023 |
| `code` | agent code mode, described below | ES2023, `AsyncFunction` |
| `real` | JSON, sorting, collections, classes, generators, BigInt, promises, regular expressions, an interpreter | ES2022 |
| `app` | `compiler`, `agent` and `cleanup`, described below | ES2023, without the features listed below |
| `octane` | Richards, DeltaBlue, Crypto, RayTrace, EarleyBoyer, RegExp, Splay, NavierStokes | ES5, `Date.now` |
| `memory` | many transient property names | ES2015 |
| `roots`, `control` | Throw during object spread or string addition, with a nonthrowing control; short loops | ES2018 |

`loop`, `int`, `float` and `call` use only functions, `var`, numbers and `print`, so an early engine can run them.

- **`quickjs`** runs [microbench.js](../bench/quickjs/microbench.js) from the pinned QuickJS, unmodified, under its MIT license. Upstream repeats each test until its time settles; [run.js](../bench/quickjs/run.js) uses fixed counts and prints each result, so every engine does the same work.
- **`context`** starts eight workers in turn, each with its own runtime and globals, loading the same file. Eight is the most hemobyte's command line allows per process, so a run takes about 5 ms. `startup` takes about 1 ms, and every other new workload 40 to 140 ms on the faster reference.
- **`octane` results are not Octane scores**, because we run fixed iteration counts, not Octane's fixed time. These are the programs behind the bench-v8 figures in Bellard's changelog, and version 7 of the V8 benchmark suite: against its copy in V8 3.19.18 only the runner's interface, Splay's pause statistics and the result checks differ. `fetch` downloads them at a pinned revision and checks their hashes; they stay out of Git because `deltablue.js` is under the GPL.

## The `app` programs resemble whole applications

| Workload | What it does | What it checks about itself |
|---|---|---|
| `compiler` | Scans, parses, minifies and compiles six variants of a 100-line program in a JavaScript subset, then runs the bytecode. Reports the position of errors in broken programs. | Compiling the minified source gives the same source and bytecode |
| `agent` | Takes 100 support tickets through a loop: render a prompt from templates, read tool calls from a scripted reply, repair and validate them, run them as promises, and trim the transcript. | Every prompt, answer and report goes into a hash |
| `cleanup` | Repairs 704 damaged JSON lines, unifies keys, dates, numbers and Unicode text, redacts secrets, merges duplicates and writes canonical JSON. | Cleaning the result again changes nothing |

**These programs avoid what hemobyte didn't support at `d03bd46`**: `async` functions, generators, `super`, private names, tagged templates, typed arrays and `Function`. `agent` chains promises instead of using `await`. A good result says nothing about those features; `async`, `generators`, `classes`, `sort` and `typed-array` cover most of them.

None needs `fetch`, a clock or the network. Single runs take about 80 to 170 ms on `qjs` on the recorded orb. To check only the answers, without useful timings:

```sh
tools/references.sh quickjs quickjs-ng
blood build --release shell.main -o build/hemobyte
python3 tools/benchmark.py run --set all --workload app --rounds 1 --warmups 0 --memory-rounds 0 \
    --engine 'qjs=build/qjs --script' \
    --engine 'qjs-ng=build/qjs-ng --script' \
    --engine hemobyte=build/hemobyte
```

It exits with 0 when every engine gives the expected answers. Add `--workload cleanup` or another name to check one program. To compare with V8, which shares no code with these engines, use Node:

```sh
node -e '
const fs = require("fs"), name = process.argv[1];
let output = "";
globalThis.print = (...values) => { output += values.join(" ") + "\n"; };
(0, eval)(fs.readFileSync(`bench/${name}.js`, "utf8"));
process.on("exit", () => {
    const { expect } = JSON.parse(fs.readFileSync("bench/workloads.json")).workloads.find(w => w.name === name);
    console.log(name, output === expect ? "matches" : "DIFFERS");
});' cleanup
```

## The `code` programs are agent scripts

Five of the nine workloads are the scripts in [`tasks/`](../tasks) with awaited tools. The others are longer: calls with a concurrency limit and retries, an async generator over pages, a search and rewrite of files, and promise chains without `await`.

Every run compiles a script text that differs from run to run and gets fresh tools. A tool call returns a promise that the [host](../bench/code/host.js) settles on a later turn, newest request first. All calls and answers go into a hash.

**The tools are JavaScript, not native functions**, because the engines' command lines share no native async function besides timers. [`tools/reuse.py --tasks`](#repeat-an-agent-task-in-new-vms) measures hemobyte's own tool calls.

## Reuse one context across evaluations

```sh
tools/references.sh quickjs quickjs-ng
bench/reuse/build.sh
bench/reuse/build.sh first 87adcad
bench/reuse/build.sh previous 4e9ee40
bench/reuse/build.sh current .
python3 tools/reuse.py qjs=build/reuse/qjs qjs-ng=build/reuse/qjs-ng \
    first=build/reuse/first previous=build/reuse/previous current=build/reuse/current
```

`tools/reuse.py` times, samples memory and analyzes as `tools/benchmark.py` does. Each process initializes one VM, then evaluates a fresh copy of one script 20,000 times (small) or 128 times with a 1 MiB comment (large). The large input isolates source retention and scanning, not complex parsing.

A global counter advances on each call and every third result is thrown. The harness checks the sum of returned and thrown integers, the number of throws and a final call to a function that predates the loop.

The C host links only the two references. The Blood host calls `Vm.eval` directly, with each revision's CLI host functions. For CLI programs that catch exceptions within one script, use `tools/benchmark.py run --workload roots`.

To compare prepared scripts, compile once per process on **all three engines**. Keep these timings apart from ordinary evaluations, which copy and parse new input every time.

```sh
bench/reuse/build.sh
bench/reuse/build.sh prepared . --prepared
python3 tools/reuse.py 'qjs=build/reuse/qjs --prepared' 'qjs-ng=build/reuse/qjs-ng --prepared' \
    prepared=build/reuse/prepared --out build/prepared.json
```

The times include the first compile and all executions. The QuickJS hosts use `JS_EVAL_FLAG_COMPILE_ONLY` and run a retained copy with `JS_EvalFunction`. The Blood host prepares a script, runs it with the same inputs and releases it before checking the original function.

## Repeat an agent task in new VMs

```sh
bench/repeat/build.sh base 77d0430 fresh
bench/repeat/build.sh fresh . fresh
bench/repeat/build.sh prepared . prepared
bench/repeat/build.sh reuse . reuse
python3 tools/reuse.py --tasks fresh=build/repeat/fresh prepared=build/repeat/prepared \
    reuse=build/repeat/reuse base=build/repeat/base --out build/repeat.json
```

`tools/reuse.py --tasks` runs each [native agent task](agents.md) 500 times per process, each time with a new VM and new host state. The first host it gets is the baseline. `bench/repeat/build.sh NAME REVISION MODE` builds a host from a revision of the engine and its agent host, or `.` for this tree:

| Mode | Each run |
| --- | --- |
| `fresh` | copies the realm in the binary and compiles the task with `hb.AgentRun.start`. Works back to `77d0430`. |
| `prepared` | starts from one `hb.AgentProgram` and frees its buffers. |
| `reuse` | the same, but ends with `program.finish`. Older revisions hand the run's buffers to the next run there. |

Times and peak memory include the one `prepare` call. Each process compares every run's trace with its first, and the harness compares that one with `tasks/expected.json`.

For exact work instead of time, add `--symbols` to a build and count calls: `valgrind --tool=callgrind build/repeat/reuse 100 tasks/quotes.js`.

## Code mode: agents' scripts through the embedding API

In code mode a host runs a script that an agent wrote, once, in a fresh sandbox; it mostly awaits the host's tools and reshapes JSON. `tools/codemode.py` measures that inside one host process, through each engine's embedding API, not its command line.

```sh
tools/references.sh quickjs quickjs-fast quickjs-ng-fast            # once
bench/codemode/build.sh build/codemode references                   # once
python3 tools/release.py -o build/hemobyte                          # for the profile of the Blood host
bench/codemode/build.sh build/codemode hemobyte build/hemobyte.profdata    # trains the C library itself

python3 tools/codemode.py run \
    --engine qjs=build/codemode/qjs --engine qjs-ng=build/codemode/qjs-ng \
    --engine hb-c=build/codemode/hb-c --engine hb-c-fast=build/codemode/hb-c-fast --engine hb=build/codemode/hb
python3 tools/codemode.py check --engine qjs=build/codemode/qjs --engine hb-c=build/codemode/hb-c
```

| Host | What it is |
|---|---|
| `qjs`, `qjs-ng` | The references, linked into a C host with the options, profile and link settings of the [fast builds](references.md#the-fast-builds-are-the-fastest-we-measured) |
| `hb-c` | The [C API](../examples/c_host/README.md), built as its README says |
| `hb-c-fast` | The [release build](release.md#the-c-library-needs-a-profile-of-its-own) of the same library: full LTO and a profile of its own |
| `hb` | `hb.AgentRun` from a Blood program, with full LTO and the profile of the shell. Clang drops that profile for 342 functions, so the difference from `hb-c-fast` is more than what the C adapter costs. |

**Every run gets a new VM and a script text that no run had before**, so nothing can reuse compiled code. `-p` on a host, as in `--engine 'hb-kept=build/codemode/hb -p'`, prepares a realm once: `qjs` keeps its runtime and makes a context per run, `hb` copies an `AgentProgram` that imports the new script, and `hb-c` copies a prepared program that evaluates it. Report those on their own rows.

**A host that cannot run a script counts as "refused", and refused scripts are missing from the mean.** Read the count beside it. A wrong answer or other failure makes the command exit with 1; for held-out scripts the report gives only means and counts, and `--names` shows each.

`check` runs the scripts of [`checks.json`](../bench/codemode/checks.json) under limits: memory, steps, interruption from another thread, errors with line and column, values that are not plain JSON, and isolation. Each passes or fails, and the report says how the script ended and how long an interruption took.

### What the workloads measure

| Group | Contents |
|---|---|
| `agent` | 18 scripts, 6 of them held out, with 1 to 30 calls and 0.6 to 231 kB of JSON or text. Their geometric mean is the headline. |
| `vm` | Make a VM, run `1 + 1` and tear it down: `vm-first` for the first VM of a process, `vm` for later ones |
| `cost` | One thing on its own: a call that returns at once, an awaited call, a reply, an argument, `JSON.parse`, `JSON.stringify`, compiling. The report subtracts a matching workload of the group `base`. |
| `many` | Memory per live VM, idle, waiting, and holding 20 kB. Time per run with 1, 16 and 256 runs open on one thread. |

Each process runs a task many times and prints the mean time of a run, leaving out the first run and a tenth more as warmup. Otherwise the [rules above](#what-the-numbers-mean) hold: 2 warmup and 15 timed processes per pair, interleaved on one CPU, medians, and intervals over whole rounds. Peak memory is the whole process's.

### The hosts do the same work

A task in [`bench/codemode/`](../bench/codemode) is a script and its tools. `tools/codemode.py` runs both once in the pinned QuickJS, records every call with argument and reply, and checks the record's digest. Every host replays it, compares each argument and the answer byte for byte, and answers open calls in one fixed order that differs from the call order.

Arguments and replies cross as JSON text. The QuickJS host is set up as a careful embedder would, and we measured each choice that costs or saves time:

- a runtime and a context per run, with all of ES2023's library as in `JS_NewContext`. Temporal and Intl stay out, though hemobyte's realm has them;
- a memory limit of 16 MiB, as in every host, a stack limit of 256 KiB and an interrupt handler;
- `JS_JSONStringify` for arguments and `JS_ParseJSON` for replies;
- no search for cycles before 4 MiB, and an allocator that keeps its memory between runs. Together they save up to 27%, most with large replies.

The hemobyte hosts share one set of limits: 16 MiB of heap, up to 16 MiB in one transfer, 1,000 calls and 65,536 stack slots, and every run can be interrupted. `hb-c` gives its runs an `answer` function when a task has a synchronous tool, so a call that returns at once takes the direct way in every host.

## Check the harness

```sh
python3 -m unittest discover -s tests/benchmark -v
```

The tests run fake engines that give wrong, partial or extra output, crash or exit with an error after a correct answer, hang, fail once in several runs, or change on disk during the run. Each must be rejected while the good engine beside it is still measured. Fake code mode hosts that refuse a script or answer wrongly get the same treatment.
