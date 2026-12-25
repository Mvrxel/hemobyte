# Benchmark

`tools/benchmark.py` runs the same JavaScript files on several engines, checks every answer and reports speedups over a baseline. It needs Python 3.13 and the packages that `.agents/setup` installs.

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

Without `--workload`, it runs the whole tuning set. Pass workload or group names to choose others, as in `--workload loop --workload octane`. The first engine is the baseline of the pairwise speedups unless `--baseline` names another.

## The suite has two sets

[Speed phase](speed.md) freezes the suite: workloads may be added, but none may be edited or removed. Each entry in `workloads.json` has a `set`:

- **`tuning`**, 84 workloads, is what everybody profiles, trains and tunes on. It gives the headline.
- **`held-out`**, 28 workloads, shows whether the gains are general. It runs only at milestones, with `--set held-out`, or `--set all` for both sets. Naming a held-out workload without `--set` stops the command.

The held-out workloads are a quarter of the suite and come only from the ones added for this phase, in `quickjs`, `everyday`, `code` and `load`. **The groups `micro`, `real`, `app`, `octane`, `memory`, `roots` and `control` have nothing held out**, because earlier rounds were tuned on them. A gain that shows only there has no held-out check. Within each group we drew at random and kept the draw in which the two sets were closest in average ratio and spread at the start of the phase, so a gap that opens later means that the gains did not carry over.

## The headline compares with the faster reference

Engines named `qjs` and `qjs-ng` are the references; `--reference NAME` picks others. Give those names to the [fast builds](references.md#the-fast-builds-are-the-fastest-we-measured), as above. On each workload the reference is the one with the lower median, and the ratio is its time divided by the engine's. The report ends with one row per engine and set:

- the geometric mean of those ratios with its 95% interval. The `tuning` row is the headline;
- how many workloads of the set count. **It is the headline only when that is all of them**;
- the geometric mean of the engine's peak memory divided by the peak of the same reference;
- the number of workloads on which the engine is slower than the reference. The raw JSON names them.

The command exits with 1 when it rejects any engine on any workload, and it still writes the raw JSON. Don't build or test anything while it runs, because the orb's logical CPUs share cores and cache.

## Pass `--script` to both reference engines

Given only a file, quickjs-ng compiles it once to see whether it could be a module and again to run it. Our files can, so it runs them as strict modules. Bellard's `qjs` runs the same files as sloppy scripts. This changes the result: recursive calls took 34 ms as a module and 41 ms as a script. Most Octane programs fail as modules.

Before measuring, the harness runs `print(typeof this)` on each engine, records whether it sees a script, and warns when it doesn't.

## An engine needs only `print` and a file argument

An engine is any command that takes a JavaScript path as its last argument, runs it, writes `print` output to standard output and exits with 0. The harness hashes the executable and every file named in the command.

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

To repeat an older 28-workload `all` run, pass `--set all --workload load --workload micro --workload real --workload octane`; it now includes the three later `load` workloads.

**`quickjs`** runs [microbench.js](../bench/quickjs/microbench.js) from the pinned QuickJS, unmodified and under its MIT license. Upstream repeats each test until its time settles. [run.js](../bench/quickjs/run.js) replaces that loop with fixed counts and prints what each test returned, so every engine does the same work.

**`context`** starts eight workers one after another. Each has its own runtime and globals and loads the same file. Eight is the most that hemobyte's command line allows per process, so a run takes only about 5 ms. `startup` takes about 1 ms. Every other new workload takes about 40 to 140 ms on the faster reference.

Octane contains the programs behind the bench-v8 figures in Bellard's changelog. `fetch` downloads them at a pinned revision and checks their hashes. They stay out of Git because `deltablue.js` is under the GPL. We run fixed iteration counts, not Octane's fixed time, so **these results are not Octane scores**. The same eight programs make up version 7 of the V8 benchmark suite. We compared them with its copy in V8 3.19.18: only the runner's interface, the pause statistics in Splay and the result checks differ.

## A run counts only if its answer is right

A run must exit with 0 before the timeout and print exactly the expected text. The expected answers in [`workloads.json`](../bench/workloads.json) are what both reference engines print. V8 prints the same for every workload except `context`, which it can't run. One bad run rejects the engine on that workload, including its earlier correct runs. The JSON keeps the bad run with its output. If an engine's files change during the measurement, all its results are rejected.

## The `app` programs resemble whole applications

| Workload | What it does | What it checks about itself |
|---|---|---|
| `compiler` | Scans, parses, minifies and compiles six variants of a 100-line program in a JavaScript subset, then runs the bytecode. Reports the position of errors in broken programs. | Compiling the minified source gives the same source and bytecode |
| `agent` | Takes 100 support tickets through a loop: render a prompt from templates, read tool calls from a scripted reply, repair and validate them, run them as promises, and trim the transcript. | Every prompt, answer and report goes into a hash |
| `cleanup` | Repairs 704 damaged JSON lines, unifies keys, dates, numbers and Unicode text, redacts secrets, merges duplicates and writes canonical JSON. | Cleaning the result again changes nothing |

No program needs `fetch`, a clock or the network. On the recorded orb, single runs take about 80 to 170 ms on `qjs`. To check only the answers, without useful timings:

```sh
tools/references.sh quickjs quickjs-ng
blood build --release shell.main -o build/hemobyte
python3 tools/benchmark.py run --set all --workload app --rounds 1 --warmups 0 --memory-rounds 0 \
    --engine 'qjs=build/qjs --script' \
    --engine 'qjs-ng=build/qjs-ng --script' \
    --engine hemobyte=build/hemobyte
```

It exits with 0 when every engine gives the expected answers. Name one program, as in `--workload cleanup`, to check it alone. To compare an answer with V8, which none of these engines share code with, use Node:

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

**These programs avoid what hemobyte didn't support at `d03bd46`**: `async` functions, generators, `super`, private names, tagged templates, typed arrays and `Function`. `agent` chains promises instead of using `await`. A good result here says nothing about those features. `async`, `generators`, `classes`, `sort` and `typed-array` cover most of them.

**PsychoScript isn't comparable on this group.** Besides its different host, it answers only `agent`. It refuses the cyclic objects in `compiler`, and its `normalize("NFC")` leaves some letters in `cleanup` decomposed.

## The `code` programs are agent scripts

Five of the nine workloads are the scripts in [`tasks/`](../tasks) with awaited tools. The others are longer: calls with a concurrency limit and retries, an async generator over pages, a search and rewrite of files, and promise chains without `await`. Every run compiles the text of its script, which differs from run to run, and gives it fresh tools. A tool call returns a promise that the [host](../bench/code/host.js) settles on a later turn, newest request first. All calls and answers go into a hash.

**The tools are JavaScript, not native functions**, because the command lines of the engines share no native async function besides timers. Use [`tools/reuse.py --tasks`](#repeat-an-agent-task-in-new-vms) to measure hemobyte's own tool calls.

## What the numbers mean

Each run is a new process on one pinned CPU. Every round runs every workload once on each engine, in a random order that the seed fixes. Two warmup rounds are checked but not counted, then 15 rounds are timed.

- Wall time covers the whole process: start, parse, run and exit. The harness reports no separate phases, because it can't see them from outside and engines' own clocks aren't comparable. Use `startup` and `parse` to judge those costs.
- CPU time is user plus system time. If it is well below wall time, something else used the CPU.
- p95 and maximum describe the slow tail. With 15 rounds, p95 lies between the two slowest runs.
- IQR is the middle half of the runs divided by the median. It shows how noisy a row is.
- Throughput divides a fixed amount of work by the median wall time, so it includes startup.
- Peak memory comes from three separate runs under GNU `time`. A tiny C program reads 1.3 MiB there. Python's own `wait4` would report Python's peak instead.
- Speedup is the baseline's median divided by the engine's, so above 1 is faster. Brackets hold a 95% bootstrap interval that resamples whole rounds. **An interval that contains 1 shows no difference.** Use at least 10 rounds; with fewer, the interval is too narrow.

Geometric means come in two forms. "Own" covers workloads that both this engine and the baseline answered. "Shared" covers those that every engine answered. **Compare engines with each other only on "Shared"**, and read the count beside each mean: an engine that answers three easy workloads can have a high mean.

The interval covers noise within one session. It doesn't cover a different orb or code layout changes between builds, so repeat a small gain in a second session before trusting it.

**Judge `startup` over several runs of the harness, with about 100 rounds each.** Its time depends on where the engine's file sits in memory, which changes each time the file is read from disk. One build lost 5% to its control in a single session and 0.6% over 20. The harness therefore reads every engine from disk again when it starts, so that a freshly linked file has no advantage. Take the median of each run, and get the interval from the ratios of the runs. Name each file once: a file that ran twice in every round measured about 5% faster than identical copies that ran once.

## Engines with another interface use an adapter

PsychoScript has no `print` and writes a JSON outcome, so it needs an adapter:

```sh
python3 tools/benchmark.py run --engine 'qjs=build/qjs --script' \
    --engine 'psychoscript=build/psychoscript-blood --file' --adapter psychoscript=psychoscript
```

The adapter puts `const print = console.log;` before each program and reads the answer from the outcome's `logs`. It rejects an outcome that isn't `ok`, is truncated, or has a value or warnings. The adapted source is written and hashed before timing starts.

**These times aren't equivalent to the others.** They include PsychoScript's benchmark tools setup, its confined host, strict code and the JSON outcome. The report says so, and leaves adapted engines out of "Shared". PsychoScript answered 18 of 31 workloads: it has no constructor-function prototypes, private class fields or cyclic objects, and it limits source to 256 KiB.

To add another adapter, add an entry to `ADAPTERS` with the source to prepend and a function that turns standard output into the printed text.

## Reuse one context across evaluations

`tools/reuse.py` uses the same interleaved timing, memory sampling and analysis as `tools/benchmark.py`. Each process initializes one VM, then evaluates a fresh copy of the same script 20,000 times (small) or 128 times with a 1 MiB comment (large). The large input isolates source retention and scanning, not complex parsing. A global counter advances on each call and every third result is thrown. The harness checks the sum of the returned and thrown integers, the number of throws and a final call to a function that predates the loop.

```sh
tools/references.sh quickjs quickjs-ng
bench/reuse/build.sh
bench/reuse/build.sh first 87adcad
bench/reuse/build.sh previous 4e9ee40
bench/reuse/build.sh current .
python3 tools/reuse.py qjs=build/reuse/qjs qjs-ng=build/reuse/qjs-ng \
    first=build/reuse/first previous=build/reuse/previous current=build/reuse/current
```

The C host links only against the two references. The Blood host calls `Vm.eval` directly, with the CLI's host functions from each revision. PsychoScript has no equivalent host in this test. For ordinary CLI programs that catch exceptions within one script, pass `--workload roots` to `tools/benchmark.py run`.

To compare prepared scripts, compile once per process on **all three engines**. This includes the initial compile and all executions. The two QuickJS hosts use `JS_EVAL_FLAG_COMPILE_ONLY` and run a retained copy with `JS_EvalFunction`. The Blood host prepares a script, runs it with the same inputs and releases it before checking the original function. Keep these timings separate from ordinary evaluations, which copy and parse new input every time.

```sh
bench/reuse/build.sh
bench/reuse/build.sh prepared . --prepared
python3 tools/reuse.py 'qjs=build/reuse/qjs --prepared' 'qjs-ng=build/reuse/qjs-ng --prepared' \
    prepared=build/reuse/prepared --out build/prepared.json
```

## Repeat an agent task in new VMs

`tools/reuse.py --tasks` runs each [native agent task](agents.md) 500 times per process, with a new VM and new host state every time. `bench/repeat/build.sh` builds a host for one of three modes:

| Mode | Each run |
| --- | --- |
| `fresh` | copies the realm in the binary and compiles the task with `hb.AgentRun.start`. Works back to `77d0430`. |
| `prepared` | starts from one `hb.AgentProgram` and frees its buffers. |
| `reuse` | the same, but ends with `program.finish`. Older revisions hand the run's buffers to the next run there. |

```sh
bench/repeat/build.sh base 77d0430 fresh
bench/repeat/build.sh fresh . fresh
bench/repeat/build.sh prepared . prepared
bench/repeat/build.sh reuse . reuse
python3 tools/reuse.py --tasks fresh=build/repeat/fresh prepared=build/repeat/prepared \
    reuse=build/repeat/reuse base=build/repeat/base --out build/repeat.json
```

The first argument names the binary. The second picks the revision of both the engine and its agent host, or `.` for this tree, so the same bench files compare two revisions. The first host given to `tools/reuse.py` is the baseline. Times and peak memory include the one `prepare` call. Each process compares the trace of every run with its first, and the harness compares that one with `tasks/expected.json`.

For exact work instead of time, add `--symbols` to a build and count calls: `valgrind --tool=callgrind build/repeat/reuse 100 tasks/quotes.js`.

## Code mode: agents' scripts through the embedding API

In code mode a host runs a script that an agent wrote, once, in a fresh sandbox. The script mostly calls the host's tools, awaits their results and reshapes JSON. `tools/codemode.py` measures that inside one host process, through each engine's embedding API. The command lines of the engines play no part.

```sh
tools/references.sh quickjs quickjs-fast quickjs-ng-fast            # once
bench/codemode/build.sh build/codemode references                   # once
python3 tools/release.py -o build/hemobyte                          # its profile also fits the hosts
bench/codemode/build.sh build/codemode hemobyte build/hemobyte.profdata

python3 tools/codemode.py run \
    --engine qjs=build/codemode/qjs --engine qjs-ng=build/codemode/qjs-ng \
    --engine hb-c=build/codemode/hb-c --engine hb-c-fast=build/codemode/hb-c-fast --engine hb=build/codemode/hb
python3 tools/codemode.py check --engine qjs=build/codemode/qjs --engine hb-c=build/codemode/hb-c
```

| Host | What it is |
|---|---|
| `qjs`, `qjs-ng` | The references, linked into a C host with the options, profile and link settings of the [fast builds](references.md#the-fast-builds-are-the-fastest-we-measured) |
| `hb-c` | The [C API](../examples/c_host/README.md), built as its README says |
| `hb-c-fast` | The same with full LTO and the profile of the release build |
| `hb` | `hb.AgentRun` from a Blood program, with those options too. The difference from `hb-c-fast` is what the C adapter costs. |

**Every run gets a new VM and a script text that no run had before**, so nothing can reuse compiled code. Add `-p` to a host, as in `--engine 'hb-kept=build/codemode/hb -p'`, to prepare a realm once. Then `qjs` keeps its runtime and makes a new context for each run, `hb` copies an `AgentProgram` that imports the new script, and `hb-c` copies a prepared program that evaluates it. Report those on their own rows.

### The hosts do the same work

A task in [`bench/codemode/`](../bench/codemode) is a script and its tools. `tools/codemode.py` runs both once in the pinned QuickJS, records every call with its argument and reply, and checks the digest of the record. All hosts replay it. They compare each argument and the answer with it byte for byte, and answer open calls in one fixed order that differs from the order of the calls. Arguments and replies cross as JSON text.

The QuickJS host is set up as a careful embedder would do it. We measured each choice that costs or saves time:

- a runtime and a context per run, with all of ES2023's library as in `JS_NewContext`. Temporal and Intl stay out, though hemobyte's realm has them;
- a memory limit of 16 MiB, as in every host, a stack limit of 256 KiB and an interrupt handler;
- `JS_JSONStringify` for arguments and `JS_ParseJSON` for replies;
- no search for cycles before 4 MiB, and an allocator that keeps its memory between runs. Together they save up to 27%, most with large replies.

The hemobyte hosts share one set of limits: 16 MiB of heap, up to 16 MiB in one transfer, 1,000 calls, and 65,536 stack slots. Every run can be interrupted. `hb-c` gives its runs an `answer` function when a task has a synchronous tool, so a call that returns at once takes the direct way in every host.

### What the workloads measure

| Group | Contents |
|---|---|
| `agent` | 18 scripts, 6 of them held out, with 1 to 30 calls and 0.6 to 231 kB of JSON or text. Their geometric mean is the headline. |
| `vm` | Make a VM, run `1 + 1` and tear it down: `vm-first` for the first VM of a process, `vm` for later ones |
| `cost` | One thing on its own: a call that returns at once, an awaited call, a reply, an argument, `JSON.parse`, `JSON.stringify`, compiling. The report subtracts a matching workload of the group `base`. |
| `many` | Memory per live VM, idle, waiting, and holding 20 kB. Time per run with 1, 16 and 256 runs open on one thread. |

Each process runs a task many times and prints the mean time of a run, without the first run and a tenth more to warm up. Apart from that the [rules above](#what-the-numbers-mean) hold: 2 warmup and 15 timed processes per pair, interleaved on one CPU, medians, and intervals that resample whole rounds. Peak memory is that of the whole process.

**A host that cannot run a script counts as "refused", and refused scripts are missing from the mean.** Read the count beside it. A wrong answer or any other failure makes the command exit with 1. For the held-out scripts the report gives only means and counts; `--names` shows each.

`check` runs the scripts of [`checks.json`](../bench/codemode/checks.json) under limits: memory, steps, interruption from another thread, errors with line and column, values that are not plain JSON, and isolation. Each passes or fails, and the report says how the script ended and how long an interruption took to act.

## Check the harness

```sh
python3 -m unittest discover -s tests/benchmark -v
```

The tests run fake engines that give wrong, partial or extra output, crash or exit with an error after a correct answer, hang, fail once in several runs, or change on disk during the run. Each must be rejected while the good engine beside it is still measured. Fake code mode hosts that refuse a script or answer wrongly get the same treatment.
