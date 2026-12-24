# Benchmark

`tools/benchmark.py` runs the same JavaScript files on several engines, checks every answer and reports speedups over a baseline. It needs Python 3.13 and the packages that `.agents/setup` installs.

```sh
python3 tools/benchmark.py list
python3 tools/benchmark.py fetch    # once, for the "octane" and "parse" workloads

python3 tools/benchmark.py run --workload all \
    --engine 'qjs=build/qjs --script' \
    --engine 'qjs-ng=build/qjs-ng --script' \
    --engine hemobyte=build/hemobyte \
    --engine previous=build/hemobyte-1a2b3c4
```

The first engine is the baseline unless `--baseline` names another. Without `--workload`, it runs `startup`, `micro` and `real`, which need no download. Pass workload or group names to choose others, as in `--workload loop --workload octane`.

The command exits with 1 when it rejects any engine on any workload, and it still writes the raw JSON. Don't build or test anything while it runs: the orb's two logical CPUs share one core.

## Pass `--script` to both reference engines

Given only a file, quickjs-ng compiles it once to see whether it could be a module and again to run it. Our files can, so it runs them as strict modules. Bellard's `qjs` runs the same files as sloppy scripts. This changes the result: recursive calls took 34 ms as a module and 41 ms as a script. Most Octane programs fail as modules.

Before measuring, the harness runs `print(typeof this)` on each engine, records whether it sees a script, and warns when it doesn't.

## An engine needs only `print` and a file argument

An engine is any command that takes a JavaScript path as its last argument, runs it, writes `print` output to standard output and exits with 0. The harness hashes the executable and every file named in the command.

| Group | Contents | Needs |
|---|---|---|
| `load` | `startup`; `parse`, which compiles 465 KB of source without running it | `print` |
| `micro` | loop, integer and double arithmetic, calls, closures, properties, arrays, typed arrays, strings | ES5, plus typed arrays for one workload |
| `real` | JSON, sorting, collections, classes, generators, BigInt, promises, regular expressions, an interpreter | ES2022 |
| `app` | `compiler`, `agent` and `cleanup`, described below | ES2023, without the features listed below |
| `roots` | Throw during object spread or string addition, with a nonthrowing control | ES2018 |
| `octane` | Richards, DeltaBlue, Crypto, RayTrace, EarleyBoyer, RegExp, Splay, NavierStokes | ES5, `Date.now` |

`loop`, `int`, `float` and `call` use only functions, `var`, numbers and `print`, so an early engine can run them.

`app` and `roots` aren't in the default selection, so default results stay comparable with older ones. `all` includes both and now has 34 workloads. To repeat an older 28-workload `all` run, pass `--workload load --workload micro --workload real --workload octane`.

Octane contains the programs behind the bench-v8 figures in Bellard's changelog. `fetch` downloads them at a pinned revision and checks their hashes. They stay out of Git because `deltablue.js` is under the GPL. We run fixed iteration counts, not Octane's fixed time, so **these results are not Octane scores**.

## A run counts only if its answer is right

A run must exit with 0 before the timeout and print exactly the expected text. V8 supplied the expected answers in [`workloads.json`](../bench/workloads.json), and both reference engines agree with them. One bad run rejects the engine on that workload, including its earlier correct runs. The JSON keeps the bad run with its output. If an engine's files change during the measurement, all its results are rejected.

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
python3 tools/benchmark.py run --workload app --rounds 1 --warmups 0 --memory-rounds 0 \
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
| `fresh` | builds a realm and compiles the task with `hb.AgentRun.start`. Works back to `77d0430`. |
| `prepared` | starts from one `hb.AgentProgram` and frees its buffers. |
| `reuse` | starts from one `hb.AgentProgram` and hands its buffers to the next run with `program.finish`. |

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

## Check the harness

```sh
python3 -m unittest discover -s tests/benchmark -v
```

The tests run fake engines that give wrong, partial or extra output, crash or exit with an error after a correct answer, hang, fail once in several runs, or change on disk during the run. Each must be rejected while the good engine beside it is still measured.
