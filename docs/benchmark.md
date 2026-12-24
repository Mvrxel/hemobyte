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
| `octane` | Richards, DeltaBlue, Crypto, RayTrace, EarleyBoyer, RegExp, Splay, NavierStokes | ES5, `Date.now` or `performance.now` |

`loop`, `int`, `float` and `call` use only functions, `var`, numbers and `print`, so an early engine can run them.

Octane contains the programs behind the bench-v8 figures in Bellard's changelog. `fetch` downloads them at a pinned revision and checks their hashes. They stay out of Git because `deltablue.js` is under the GPL. We run fixed iteration counts, not Octane's fixed time, so **these results are not Octane scores**.

## A run counts only if its answer is right

A run must exit with 0 before the timeout and print exactly the expected text. V8 supplied the expected answers in [`workloads.json`](../bench/workloads.json), and both reference engines agree with them. One bad run rejects the engine on that workload, including its earlier correct runs. The JSON keeps the bad run with its output. If an engine's files change during the measurement, all its results are rejected.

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

**These times aren't equivalent to the others.** They include PsychoScript's benchmark tools setup, its confined host, strict code and the JSON outcome. The report says so, and leaves adapted engines out of "Shared". PsychoScript answered 17 of 28 workloads: it has no constructor-function prototypes or private class fields, and it limits source to 256 KiB.

To add another adapter, add an entry to `ADAPTERS` with the source to prepend and a function that turns standard output into the printed text.

## Check the harness

```sh
python3 -m unittest discover -s tests/benchmark -v
```

The tests run fake engines that give wrong, partial or extra output, crash or exit with an error after a correct answer, hang, fail once in several runs, or change on disk during the run. Each must be rejected while the good engine beside it is still measured.
